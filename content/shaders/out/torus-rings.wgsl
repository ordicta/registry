struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn rot_0( p_0 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S1 : f32 = p_0.x;
    var _S2 : f32 = p_0.y;
    return vec2<f32>(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

fn sdTorus_0( p_1 : vec3<f32>,  t_0 : vec2<f32>) -> f32
{
    return length(vec2<f32>(length(p_1.xz) - t_0.x, p_1.y)) - t_0.y;
}

fn mapT_0( p_2 : vec3<f32>,  time_1 : f32) -> f32
{
    var a_1 : vec3<f32> = p_2;
    var _S3 : vec2<f32> = rot_0(p_2.xy, time_1 * 0.69999998807907104f);
    a_1.x = _S3.x;
    a_1.y = _S3.y;
    var _S4 : vec2<f32> = rot_0(a_1.yz, time_1 * 0.5f);
    a_1.y = _S4.x;
    a_1.z = _S4.y;
    var b_0 : vec3<f32> = p_2;
    var _S5 : vec2<f32> = rot_0(p_2.yz, 1.5700000524520874f + time_1 * 0.60000002384185791f);
    b_0.y = _S5.x;
    b_0.z = _S5.y;
    var _S6 : vec2<f32> = rot_0(b_0.xz, time_1 * 0.40000000596046448f);
    b_0.x = _S6.x;
    b_0.z = _S6.y;
    var c_1 : vec3<f32> = p_2;
    var _S7 : vec2<f32> = rot_0(p_2.xz, time_1 * 0.30000001192092896f);
    c_1.x = _S7.x;
    c_1.z = _S7.y;
    var _S8 : vec2<f32> = rot_0(c_1.xy, 1.5700000524520874f - time_1 * 0.80000001192092896f);
    c_1.x = _S8.x;
    c_1.y = _S8.y;
    return min(min(sdTorus_0(a_1, vec2<f32>(1.0f, 0.11999999731779099f)), sdTorus_0(b_0, vec2<f32>(0.75f, 0.11999999731779099f))), sdTorus_0(c_1, vec2<f32>(0.5f, 0.11999999731779099f)));
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_2 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_0 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 3.5f);
    var rd_0 : vec3<f32> = normalize(vec3<f32>(uv_0, -1.7000000476837158f));
    var i_0 : i32 = i32(0);
    var t_1 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(80)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var d_0 : f32 = mapT_0(ro_0 + rd_0 * vec3<f32>(t_1), time_2);
        if((d_0 < 0.0010000000474974513f))
        {
            hit_0 = 1.0f;
            break;
        }
        var t_2 : f32 = t_1 + d_0;
        if((t_2 > 10.0f))
        {
            hit_0 = 0.0f;
            t_1 = t_2;
            break;
        }
        i_0 = i_0 + i32(1);
        t_1 = t_2;
    }
    var _S9 : vec3<f32> = vec3<f32>(0.039999999105930328f, 0.039999999105930328f, 0.070000000298023224f) + vec3<f32>((0.05000000074505806f * uv_0.y));
    var col_0 : vec3<f32>;
    if((hit_0 > 0.5f))
    {
        var p_3 : vec3<f32> = ro_0 + rd_0 * vec3<f32>(t_1);
        const _S10 : vec3<f32> = vec3<f32>(0.0010000000474974513f, 0.0f, 0.0f);
        const _S11 : vec3<f32> = vec3<f32>(0.0f, 0.0010000000474974513f, 0.0f);
        const _S12 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0010000000474974513f);
        var n_0 : vec3<f32> = normalize(vec3<f32>(mapT_0(p_3 + _S10, time_2) - mapT_0(p_3 - _S10, time_2), mapT_0(p_3 + _S11, time_2) - mapT_0(p_3 - _S11, time_2), mapT_0(p_3 + _S12, time_2) - mapT_0(p_3 - _S12, time_2)));
        var l_0 : vec3<f32> = normalize(vec3<f32>(0.5f, 0.80000001192092896f, 0.60000002384185791f));
        col_0 = mix(vec3<f32>(0.10000000149011612f, 0.079999998211860657f, 0.059999998658895493f), vec3<f32>(0.80000001192092896f, 0.85000002384185791f, 1.0f), vec3<f32>(saturate(reflect(rd_0, n_0).y * 0.5f + 0.5f))) * vec3<f32>(0.69999998807907104f) + vec3<f32>(1.0f, 0.89999997615814209f, 0.80000001192092896f) * vec3<f32>(pow(saturate(dot(n_0, normalize(l_0 - rd_0))), 80.0f)) + vec3<f32>((0.15000000596046448f * saturate(dot(n_0, l_0))));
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
    var _S13 : f32 = pos_0.x;
    var _S14 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S14 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S14 = pos_0.y;
    }
    var _S15 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S13, _S14), u_0.resolution_0, u_0.time_0) );
    return _S15;
}

