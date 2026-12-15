struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn camRay_0( uv_0 : vec2<f32>,  fov_0 : f32) -> vec3<f32>
{
    return normalize(vec3<f32>(uv_0, fov_0));
}

fn lookDir_0( ro_0 : vec3<f32>,  ta_0 : vec3<f32>,  c_0 : vec3<f32>) -> vec3<f32>
{
    var f_0 : vec3<f32> = normalize(ta_0 - ro_0);
    var r_0 : vec3<f32> = normalize(cross(vec3<f32>(0.0f, 1.0f, 0.0f), f_0));
    return normalize(r_0 * vec3<f32>(c_0.x) + cross(f_0, r_0) * vec3<f32>(c_0.y) + f_0 * vec3<f32>(c_0.z));
}

fn hash31_0( p_0 : vec3<f32>) -> f32
{
    var _S1 : vec3<f32> = fract(p_0 * vec3<f32>(0.31830990314483643f) + vec3<f32>(0.10000000149011612f)) * vec3<f32>(17.0f);
    var _S2 : f32 = _S1.x;
    var _S3 : f32 = _S1.y;
    var _S4 : f32 = _S1.z;
    return fract(_S2 * _S3 * _S4 * (_S2 + _S3 + _S4));
}

fn vnoise3_0( p_1 : vec3<f32>) -> f32
{
    var i_0 : vec3<f32> = floor(p_1);
    var f_1 : vec3<f32> = fract(p_1);
    var u_1 : vec3<f32> = f_1 * f_1 * (vec3<f32>(3.0f) - vec3<f32>(2.0f) * f_1);
    var _S5 : f32 = u_1.x;
    var _S6 : f32 = u_1.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + vec3<f32>(1.0f, 0.0f, 0.0f)), _S5), mix(hash31_0(i_0 + vec3<f32>(0.0f, 1.0f, 0.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 1.0f, 0.0f)), _S5), _S6), mix(mix(hash31_0(i_0 + vec3<f32>(0.0f, 0.0f, 1.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 0.0f, 1.0f)), _S5), mix(hash31_0(i_0 + vec3<f32>(0.0f, 1.0f, 1.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 1.0f, 1.0f)), _S5), _S6), u_1.z);
}

fn fbm3_0( p_2 : vec3<f32>) -> f32
{
    var _S7 : vec3<f32> = p_2;
    var i_1 : i32 = i32(0);
    var a_0 : f32 = 0.5f;
    var s_0 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_1 : f32 = s_0 + a_0 * vnoise3_0(_S7);
        var _S8 : vec3<f32> = _S7 * vec3<f32>(2.0299999713897705f) + vec3<f32>(11.699999809265137f);
        var a_1 : f32 = a_0 * 0.5f;
        var _S9 : i32 = i_1 + i32(1);
        _S7 = _S8;
        i_1 = _S9;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

fn dissSdf_0( p_3 : vec3<f32>,  t_0 : f32) -> f32
{
    return length(p_3) - 1.0f - 0.079999998211860657f * fbm3_0(p_3 * vec3<f32>(2.5f) + vec3<f32>((t_0 * 0.10000000149011612f)));
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S10 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S10 / (vec3<f32>(1.0f) + _S10);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var col_0 : vec3<f32>;
    var uv_1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_1 : vec3<f32> = vec3<f32>(0.0f, 0.30000001192092896f, 3.2000000476837158f);
    var _S11 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    var bg_0 : vec3<f32> = mix(vec3<f32>(0.079999998211860657f, 0.070000000298023224f, 0.10000000149011612f), vec3<f32>(0.019999999552965164f, 0.019999999552965164f, 0.039999999105930328f), vec3<f32>((uv_1.y * 0.5f + 0.5f)));
    var _S12 : f32 = 0.43999999761581421f + 0.10000000149011612f * sin(time_1 * 0.5f);
    var i_2 : i32 = i32(0);
    var d_0 : f32 = 0.0f;
    loop
    {
        if((i_2 < i32(120)))
        {
        }
        else
        {
            col_0 = bg_0;
            break;
        }
        var p_4 : vec3<f32> = ro_1 + _S11 * vec3<f32>(d_0);
        var h_0 : f32 = dissSdf_0(p_4, time_1);
        if((h_0 < 0.0010000000474974513f))
        {
            var nz_0 : f32 = fbm3_0(p_4 * vec3<f32>(2.2000000476837158f)) * 0.80000001192092896f + fbm3_0(p_4 * vec3<f32>(6.0f)) * 0.20000000298023224f;
            if((nz_0 > _S12))
            {
                const _S13 : vec3<f32> = vec3<f32>(0.0020000000949949026f, 0.0f, 0.0f);
                const _S14 : vec3<f32> = vec3<f32>(0.0f, 0.0020000000949949026f, 0.0f);
                const _S15 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0020000000949949026f);
                col_0 = mix(mix(vec3<f32>(0.34999999403953552f, 0.33000001311302185f, 0.31999999284744263f), vec3<f32>(0.60000002384185791f, 0.57999998331069946f, 0.55000001192092896f), vec3<f32>(fbm3_0(p_4 * vec3<f32>(8.0f)))) * vec3<f32>((0.20000000298023224f + 0.80000001192092896f * saturate(dot(normalize(vec3<f32>(dissSdf_0(p_4 + _S13, time_1) - dissSdf_0(p_4 - _S13, time_1), dissSdf_0(p_4 + _S14, time_1) - dissSdf_0(p_4 - _S14, time_1), dissSdf_0(p_4 + _S15, time_1) - dissSdf_0(p_4 - _S15, time_1))), normalize(vec3<f32>(0.60000002384185791f, 0.69999998807907104f, 0.5f)))))), mix(vec3<f32>(3.0f, 0.40000000596046448f, 0.05000000074505806f), vec3<f32>(4.0f, 2.5f, 0.60000002384185791f), vec3<f32>(smoothstep(_S12 + 0.029999999329447746f, _S12, nz_0))), vec3<f32>((1.0f - smoothstep(_S12, _S12 + 0.079999998211860657f, nz_0))));
                break;
            }
            d_0 = d_0 + 0.0099999997764825821f;
        }
        else
        {
            d_0 = d_0 + h_0 * 0.69999998807907104f;
        }
        if((d_0 > 8.0f))
        {
            col_0 = bg_0;
            break;
        }
        i_2 = i_2 + i32(1);
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_0)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S16 : f32 = pos_0.x;
    var _S17 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S17 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S17 = pos_0.y;
    }
    var _S18 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S16, _S17), u_0.resolution_0, u_0.time_0) );
    return _S18;
}

