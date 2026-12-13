struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn smin_0( a_0 : f32,  b_0 : f32,  k_0 : f32) -> f32
{
    var h_0 : f32 = saturate(0.5f + 0.5f * (b_0 - a_0) / k_0);
    return mix(b_0, a_0, h_0) - k_0 * h_0 * (1.0f - h_0);
}

fn mapScene_0( p_0 : vec3<f32>,  t_0 : f32) -> f32
{
    return min(p_0.y + 1.0f, smin_0(smin_0(length(p_0 - vec3<f32>(sin(t_0) * 0.89999997615814209f, 0.0f, cos(t_0 * 0.69999998807907104f) * 0.5f)) - 0.55000001192092896f, length(p_0 - vec3<f32>(cos(t_0 * 1.2999999523162842f) * 0.80000001192092896f, sin(t_0 * 0.89999997615814209f) * 0.40000000596046448f, 0.30000001192092896f)) - 0.44999998807907104f, 0.5f), length(p_0 - vec3<f32>(0.0f, cos(t_0 * 0.80000001192092896f) * 0.5f, sin(t_0 * 1.1000000238418579f) * 0.69999998807907104f)) - 0.5f, 0.5f));
}

fn calcNormal_0( p_1 : vec3<f32>,  t_1 : f32) -> vec3<f32>
{
    const _S1 : vec3<f32> = vec3<f32>(0.0010000000474974513f, 0.0f, 0.0f);
    const _S2 : vec3<f32> = vec3<f32>(0.0f, 0.0010000000474974513f, 0.0f);
    const _S3 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0010000000474974513f);
    return normalize(vec3<f32>(mapScene_0(p_1 + _S1, t_1) - mapScene_0(p_1 - _S1, t_1), mapScene_0(p_1 + _S2, t_1) - mapScene_0(p_1 - _S2, t_1), mapScene_0(p_1 + _S3, t_1) - mapScene_0(p_1 - _S3, t_1)));
}

fn softShadow_0( ro_0 : vec3<f32>,  rd_0 : vec3<f32>,  t_2 : f32) -> f32
{
    var res_0 : f32 = 1.0f;
    var i_0 : i32 = i32(0);
    var h_1 : f32 = 0.019999999552965164f;
    loop
    {
        if((i_0 < i32(32)))
        {
        }
        else
        {
            break;
        }
        var d_0 : f32 = mapScene_0(ro_0 + rd_0 * vec3<f32>(h_1), t_2);
        var _S4 : f32 = min(res_0, 8.0f * d_0 / h_1);
        var h_2 : f32 = h_1 + clamp(d_0, 0.019999999552965164f, 0.20000000298023224f);
        var _S5 : bool;
        if((_S4 < 0.0010000000474974513f))
        {
            _S5 = true;
        }
        else
        {
            _S5 = (h_2 > 6.0f);
        }
        if(_S5)
        {
            res_0 = _S4;
            break;
        }
        var _S6 : i32 = i_0 + i32(1);
        res_0 = _S4;
        i_0 = _S6;
        h_1 = h_2;
    }
    return saturate(res_0);
}

fn palette_0( t_3 : f32,  a_1 : vec3<f32>,  b_1 : vec3<f32>,  c_0 : vec3<f32>,  d_1 : vec3<f32>) -> vec3<f32>
{
    return a_1 + b_1 * cos(vec3<f32>(6.2831854820251465f) * (c_0 * vec3<f32>(t_3) + d_1));
}

fn rainbow_0( t_4 : f32) -> vec3<f32>
{
    const _S7 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_4, _S7, _S7, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_1 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_1) / vec2<f32>(res_1.y);
    const ro_1 : vec3<f32> = vec3<f32>(0.0f, 0.40000000596046448f, 3.2000000476837158f);
    var rd_1 : vec3<f32> = normalize(vec3<f32>(uv_0, -1.6000000238418579f));
    var i_1 : i32 = i32(0);
    var t_5 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(90)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var d_2 : f32 = mapScene_0(ro_1 + rd_1 * vec3<f32>(t_5), time_1);
        if((d_2 < 0.0010000000474974513f))
        {
            hit_0 = 1.0f;
            break;
        }
        var t_6 : f32 = t_5 + d_2;
        if((t_6 > 12.0f))
        {
            hit_0 = 0.0f;
            t_5 = t_6;
            break;
        }
        i_1 = i_1 + i32(1);
        t_5 = t_6;
    }
    const _S8 : vec3<f32> = vec3<f32>(0.059999998658895493f, 0.070000000298023224f, 0.11999999731779099f);
    var _S9 : vec3<f32> = mix(_S8, vec3<f32>(0.25f, 0.20000000298023224f, 0.34999999403953552f), vec3<f32>((uv_0.y * 0.5f + 0.5f)));
    var col_0 : vec3<f32>;
    if((hit_0 > 0.5f))
    {
        var p_2 : vec3<f32> = ro_1 + rd_1 * vec3<f32>(t_5);
        var n_0 : vec3<f32> = calcNormal_0(p_2, time_1);
        var l_0 : vec3<f32> = normalize(vec3<f32>(0.60000002384185791f, 0.89999997615814209f, 0.40000000596046448f));
        var dif_0 : f32 = saturate(dot(n_0, l_0)) * softShadow_0(p_2 + n_0 * vec3<f32>(0.0099999997764825821f), l_0, time_1);
        if(((p_2.y) < -0.99000000953674316f))
        {
            col_0 = vec3<f32>(0.25f, 0.25f, 0.30000001192092896f);
        }
        else
        {
            col_0 = rainbow_0(0.60000002384185791f + 0.10000000149011612f * p_2.x + 0.05000000074505806f * time_1);
        }
        col_0 = mix(col_0 * vec3<f32>((0.15000000596046448f + 0.85000002384185791f * dif_0)) + vec3<f32>((pow(saturate(dot(reflect(rd_1, n_0), l_0)), 32.0f) * 0.60000002384185791f)), _S8, vec3<f32>((1.0f - exp(-0.019999999552965164f * t_5 * t_5))));
    }
    else
    {
        col_0 = _S9;
    }
    return vec4<f32>(gammaOut_0(col_0), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S10 : f32 = pos_0.x;
    var _S11 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S11 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    var _S12 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S10, _S11), u_0.resolution_0, u_0.time_0) );
    return _S12;
}

