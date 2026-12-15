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

fn rot_0( p_0 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_1 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S1 : f32 = p_0.x;
    var _S2 : f32 = p_0.y;
    return vec2<f32>(c_1 * _S1 - s_0 * _S2, s_0 * _S1 + c_1 * _S2);
}

fn knotSdf_0( p_1 : vec3<f32>,  t_0 : f32) -> f32
{
    var _S3 : vec3<f32> = p_1;
    var _S4 : vec2<f32> = rot_0(p_1.xz, t_0 * 0.40000000596046448f);
    _S3.x = _S4.x;
    _S3.z = _S4.y;
    var _S5 : vec2<f32> = rot_0(_S3.xy, 0.5f);
    _S3.x = _S5.x;
    _S3.y = _S5.y;
    var q_0 : vec2<f32> = abs(rot_0(vec2<f32>(length(_S3.xz) - 1.0f, _S3.y), atan2(_S3.z, _S3.x) * 1.5f)) - vec2<f32>(0.18000000715255737f);
    return (length(max(q_0, vec2<f32>(0.0f))) + min(max(q_0.x, q_0.y), 0.0f) - 0.11999999731779099f) * 0.60000002384185791f;
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var uv_1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_1 : vec3<f32> = vec3<f32>(0.0f, 1.2999999523162842f, 3.2000000476837158f);
    var rd_0 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.8999999761581421f));
    var bg_0 : vec3<f32> = mix(vec3<f32>(0.98000001907348633f, 0.93000000715255737f, 0.81999999284744263f), vec3<f32>(0.85000002384185791f, 0.77999997138977051f, 0.92000001668930054f), vec3<f32>((uv_1.y * 0.5f + 0.5f)));
    var i_0 : i32 = i32(0);
    var d_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(100)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var h_0 : f32 = knotSdf_0(ro_1 + rd_0 * vec3<f32>(d_0), time_1);
        if((h_0 < 0.0010000000474974513f))
        {
            hit_0 = 1.0f;
            break;
        }
        var d_1 : f32 = d_0 + h_0;
        if((d_1 > 12.0f))
        {
            hit_0 = 0.0f;
            d_0 = d_1;
            break;
        }
        i_0 = i_0 + i32(1);
        d_0 = d_1;
    }
    if((hit_0 < 0.5f))
    {
        return vec4<f32>(bg_0, 1.0f);
    }
    var p_2 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(d_0);
    const _S6 : vec3<f32> = vec3<f32>(0.0020000000949949026f, 0.0f, 0.0f);
    const _S7 : vec3<f32> = vec3<f32>(0.0f, 0.0020000000949949026f, 0.0f);
    const _S8 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0020000000949949026f);
    var n_0 : vec3<f32> = normalize(vec3<f32>(knotSdf_0(p_2 + _S6, time_1) - knotSdf_0(p_2 - _S6, time_1), knotSdf_0(p_2 + _S7, time_1) - knotSdf_0(p_2 - _S7, time_1), knotSdf_0(p_2 + _S8, time_1) - knotSdf_0(p_2 - _S8, time_1)));
    var l_0 : vec3<f32> = normalize(vec3<f32>(-0.5f, 0.80000001192092896f, 0.60000002384185791f));
    var ndl_0 : f32 = dot(n_0, l_0) * 0.5f + 0.5f;
    var band_0 : f32;
    if((ndl_0 < 0.34999999403953552f))
    {
        band_0 = 0.34999999403953552f;
    }
    else
    {
        if((ndl_0 < 0.60000002384185791f))
        {
            d_0 = 0.64999997615814209f;
        }
        else
        {
            if((ndl_0 < 0.81999999284744263f))
            {
                d_0 = 0.87999999523162842f;
            }
            else
            {
                d_0 = 1.0f;
            }
        }
        band_0 = d_0;
    }
    var _S9 : vec3<f32> = - rd_0;
    var _S10 : f32 = dot(n_0, _S9);
    var col_0 : vec3<f32> = mix(mix(vec3<f32>(0.94999998807907104f, 0.44999998807907104f, 0.20000000298023224f) * vec3<f32>(band_0), vec3<f32>(1.0f, 0.97000002861022949f, 0.89999997615814209f), vec3<f32>(step(0.5f, pow(saturate(dot(reflect(- l_0, n_0), _S9)), 40.0f)))), vec3<f32>(1.0f, 0.85000002384185791f, 0.60000002384185791f), vec3<f32>((step(0.69999998807907104f, (1.0f - saturate(_S10)) * step(0.5f, ndl_0)) * 0.60000002384185791f)));
    i_0 = i32(0);
    var edge_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(4)))
        {
        }
        else
        {
            break;
        }
        var a_1 : f32 = f32(i_0) * 3.1415927410125732f * 0.5f;
        var edge_1 : f32 = edge_0 + knotSdf_0(p_2 + vec3<f32>(cos(a_1), sin(a_1), 0.0f) * vec3<f32>(0.012000000104308128f), time_1);
        i_0 = i_0 + i32(1);
        edge_0 = edge_1;
    }
    var ink_0 : f32 = smoothstep(0.0040000001899898052f, 0.012000000104308128f, edge_0 - 4.0f * knotSdf_0(p_2, time_1));
    return vec4<f32>(mix(col_0, vec3<f32>(0.079999998211860657f, 0.05000000074505806f, 0.10000000149011612f), vec3<f32>((saturate(ink_0 * 3.0f) * step(0.34999999403953552f, _S10) * 0.0f + saturate(ink_0)))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S11 : f32 = pos_0.x;
    var _S12 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S12 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S12 = pos_0.y;
    }
    var _S13 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S11, _S12), u_0.resolution_0, u_0.time_0) );
    return _S13;
}

